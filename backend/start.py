import os
import sys

import uvicorn
from dotenv import load_dotenv


def main() -> None:
    backend_dir = os.path.dirname(os.path.abspath(__file__))

    os.chdir(backend_dir)
    if backend_dir not in sys.path:
        sys.path.insert(0, backend_dir)

    load_dotenv(os.path.join(backend_dir, ".env"))

    uvicorn.run(
        "authentication.main:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
    )


if __name__ == "__main__":
    main()
