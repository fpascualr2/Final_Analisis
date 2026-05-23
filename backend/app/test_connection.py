from sqlalchemy import text
from app.database import SessionLocal


def probar_conexion():
    db = SessionLocal()

    try:
        resultado = db.execute(text("SELECT DATABASE() AS base_actual;"))
        fila = resultado.fetchone()

        print("Conexión exitosa a MySQL")
        print(f"Base de datos actual: {fila.base_actual}")

    except Exception as error:
        print("Error al conectar con MySQL")
        print(error)

    finally:
        db.close()


if __name__ == "__main__":
    probar_conexion()