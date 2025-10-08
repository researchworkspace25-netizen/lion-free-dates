from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI()
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # your Vite frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Define request body
class LoginRequest(BaseModel):
    email: str
    password: str

# Dummy credentials (later we can connect to DB)
MASTER_EMAIL = "admin@example.com"
MASTER_PASSWORD = "123456ghiercierkhkerkchejrc"

@app.post("/login")
def login(request: LoginRequest):
    if request.email == MASTER_EMAIL and request.password == MASTER_PASSWORD:
        return {"message": "Login successful"}
    else:
        raise HTTPException(status_code=401, detail="Invalid credentials")
