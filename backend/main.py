from backend.routers.datasets import router as datasets_router
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

app = FastAPI(
    title="AI Invoice Management System API",
    description="Backend API for invoice and dataset management",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    messages = []

    for err in exc.errors():
        location = ".".join(str(p) for p in err.get("loc", []) if p != "body")
        message = err.get("msg", "Invalid input")
        messages.append(f"{location}: {message}" if location else message)

    return JSONResponse(
        status_code=422,
        content={"detail": "; ".join(messages)}
    )


app.include_router(datasets_router)


@app.get("/")
def home():
    return {
        "message": "AI Invoice Management System Backend is running!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }