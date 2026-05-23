from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes import auth_routes, user_routes, course_routes, content_routes, enrollment_routes, evaluation_routes, report_routes

app = FastAPI(
    title="EDUCA+ API",
    description="API REST para la plataforma de aprendizaje digital EDUCA+",
    version="1.0.0"
)

origins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_routes.router)
app.include_router(user_routes.router)
app.include_router(course_routes.router)
app.include_router(content_routes.router)
app.include_router(enrollment_routes.router)
app.include_router(evaluation_routes.router)
app.include_router(report_routes.router)

@app.get("/")
def inicio():
    return {
        "mensaje": "API de EDUCA+ funcionando correctamente",
        "proyecto": "Final_Analisis"
    }


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "database": "Final_Analisis"
    }