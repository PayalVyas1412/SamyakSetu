from datetime import  datetime

from pydantic import BaseModel, EmailStr

class LoginRequest(BaseModel):
    identifier: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
class RegisterRequest(BaseModel):
    fullname: str
    email: EmailStr
    password: str
    mobileno:str
    username:str
class MessageResponse(BaseModel):
    message: str