"""Serve the reading-room app, community reviews, and optional OpenAI features."""

from __future__ import annotations

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parent
OPENAI_API_URL = "https://api.openai.com/v1/responses"
MODEL = os.environ.get("OPENAI_MODEL", "gpt-6.2-astra")
MAX_BODY_BYTES = 20_000

TASK_INSTRUCTIONS = {
    "analysis": (
        "당신은 한국어 독서 안내자입니다. 입력된 책 소개에서 확인할 수 있는 정보만 바탕으로 "
        "핵심 주제, 읽으며 살펴볼 관전 포인트 3가지, 생각을 넓히는 질문 2가지를 정리하세요. "
        "소개에 없는 줄거리나 사실을 만들어내지 말고, 해석은 해석이라고 밝혀 주세요."
    ),
    "idea": (
        "당신은 작가의 아이디어 파트너입니다. 사용자의 출발점을 바탕으로 서로 다른 방향의 "
        "이야기 씨앗 3개를 제안하고, 각 아이디어를 한 문장 로그라인과 예상 갈등으로 정리하세요. "
        "기존 작품의 문장이나 구체적인 장면을 모방하지 마세요."
    ),
    "outline": (
        "당신은 이야기 구조를 함께 설계하는 작가 파트너입니다. 입력 내용을 바탕으로 인물의 욕망, "
        "핵심 갈등, 시작-전개-전환-결말의 흐름, 독자가 궁금해할 질문을 간결하게 제안하세요. "
        "사용자의 설정을 임의로 확정하지 말고 제안으로 표현하세요."
    ),
    "edit": (
        "당신은 한국어 문장 편집자입니다. 사용자가 준 문장의 핵심 뜻과 목소리를 보존하면서 "
        "문법과 흐름을 다듬으세요. 먼저 수정본을 제시하고, 이어서 바꾼 점을 짧게 설명하세요. "
        "원문에 없는 사실을 덧붙이지 마세요."
    ),
}


class ReadingRoomHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, format, *args):
        # Request bodies and environment credentials are intentionally never logged.
        super().log_message(format, *args)

    def send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def read_json_body(self) -> dict:
        content_length = int(self.headers.get("Content-Length", "0"))
        if content_length <= 0 or content_length > MAX_BODY_BYTES:
            raise ValueError("요청 내용이 비어 있거나 너무 큽니다.")
        try:
            payload = json.loads(self.rfile.read(content_length).decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as error:
            raise ValueError("JSON 요청을 읽을 수 없습니다.") from error
        if not isinstance(payload, dict):
            raise ValueError("JSON 객체를 보내 주세요.")
        return payload

    def do_GET(self):
        parsed = urlsplit(self.path)
        if parsed.path == "/api/health":
            self.send_json(200, {"ai_enabled": bool(os.environ.get("OPENAI_API_KEY"))})
            return

        super().do_GET()

    def do_POST(self):
        parsed = urlsplit(self.path)
        try:
            payload = self.read_json_body()
        except (ValueError, TypeError) as error:
            self.send_json(400, {"error": str(error)})
            return

        if parsed.path == "/api/ai":
            self.create_ai_response(payload)
        else:
            self.send_json(404, {"error": "요청한 기능을 찾을 수 없습니다."})

    def create_ai_response(self, payload: dict) -> None:
        api_key = os.environ.get("OPENAI_API_KEY")
        task = payload.get("task")
        if not api_key:
            self.send_json(503, {"error": "AI 기능을 사용하려면 서버에 OPENAI_API_KEY를 설정해 주세요."})
            return
        if not isinstance(task, str) or task not in TASK_INSTRUCTIONS:
            self.send_json(400, {"error": "지원하지 않는 AI 작업입니다."})
            return

        user_prompt = payload.get("prompt", "")
        book_title = payload.get("bookTitle", "")
        author = payload.get("author", "")
        description = payload.get("description", "")
        if not all(isinstance(value, str) for value in (user_prompt, book_title, author, description)):
            self.send_json(400, {"error": "요청 내용을 확인해 주세요."})
            return
        if any(len(value) > limit for value, limit in ((user_prompt, 3_000), (book_title, 300), (author, 300), (description, 8_000))):
            self.send_json(400, {"error": "입력 내용이 허용된 길이를 넘었습니다."})
            return
        if task != "analysis" and not user_prompt.strip():
            self.send_json(400, {"error": "AI에게 부탁할 내용을 입력해 주세요."})
            return

        if task == "analysis":
            input_text = (
                f"도서 제목: {book_title}\n작가: {author}\n책 소개:\n{description}\n\n"
                "위 소개를 근거로 독서 안내를 작성해 주세요."
            )
        else:
            input_text = user_prompt.strip()

        request_body = json.dumps({
            "model": MODEL,
            "instructions": TASK_INSTRUCTIONS[task],
            "input": input_text,
            "max_output_tokens": 1_000,
            "store": False,
        }).encode("utf-8")
        request = Request(
            OPENAI_API_URL,
            data=request_body,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            method="POST",
        )
        try:
            with urlopen(request, timeout=60) as response:
                result = json.loads(response.read().decode("utf-8"))
        except HTTPError as error:
            # Avoid returning upstream details that can contain account or request data.
            self.send_json(502, {"error": f"AI 응답을 받지 못했습니다. (HTTP {error.code}) 잠시 후 다시 시도해 주세요."})
            return
        except (URLError, TimeoutError, json.JSONDecodeError):
            self.send_json(502, {"error": "AI 서버에 연결하지 못했습니다. 연결 상태를 확인한 뒤 다시 시도해 주세요."})
            return

        output_text = result.get("output_text", "")
        if not output_text:
            output_parts = []
            for item in result.get("output", []):
                if item.get("type") != "message":
                    continue
                for content in item.get("content", []):
                    if content.get("type") == "output_text":
                        output_parts.append(content.get("text", ""))
            output_text = "\n".join(output_parts)
        if not output_text:
            self.send_json(502, {"error": "AI가 표시할 내용을 반환하지 않았습니다. 다시 시도해 주세요."})
            return
        self.send_json(200, {"text": output_text, "model": MODEL})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8000"))
    server = ThreadingHTTPServer(("127.0.0.1", port), ReadingRoomHandler)
    print(f"책장 서버가 http://127.0.0.1:{port} 에서 실행 중입니다.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n서버를 종료합니다.")
    finally:
        server.server_close()
