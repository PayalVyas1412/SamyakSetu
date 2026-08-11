from passlib.context import CryptContext
from jose import JWTError,jwt
from datetime import datetime,timedelta
import logging
import warnings

from core.config import Settings

logging.getLogger("passlib").setLevel(logging.ERROR)
warnings.filterwarnings("ignore", ".*error reading bcrypt version.*")
pwd_context=CryptContext(schemes=["bcrypt"],deprecated="auto")

MAX_PASSWORD_BYTES = 72
def _truncate(password: str) -> str:
    encoded = password.encode("utf-8")
    if len(encoded) > MAX_PASSWORD_BYTES:
        encoded = encoded[:MAX_PASSWORD_BYTES]
    return encoded.decode("utf-8", errors="ignore")

def hash_password(password: str) -> str:
    return pwd_context.hash(_truncate(password))

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(_truncate(plain), hashed)

SECRET_KEY="your-super-secret-key-here"
ALGORITHM="HS256"

# def create_access_token(data:dict,expires_delta:timedelta=timedelta(minutes=30)):
#     to_encode=data.copy()
#     to_encode["exp"]=datetime.utcnow()+expires_delta
#     return jwt.encode(to_encode,SECRET_KEY,algorithm=ALGORITHM)

# def decode_access_token(token: str) -> dict:
#     return jwt.decode(token, SECRET_KEY, algorithm=ALGORITHM)
def create_access_token(data: dict,expires_delta:timedelta=timedelta(minutes=30)) -> str:
    to_encode = data.copy()
    
    to_encode["exp"] = datetime.utcnow()+expires_delta
    return jwt.encode(to_encode, SECRET_KEY,algorithm=ALGORITHM)
 
def decode_access_token(token: str) -> dict:
    return jwt.decode(token, SECRET_KEY,algorithm=ALGORITHM)