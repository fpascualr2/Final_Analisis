from app.auth.security import generar_password_hash


password = "Admin123*"

hash_generado = generar_password_hash(password)

print("Contraseña:", password)
print("Hash generado:")
print(hash_generado)