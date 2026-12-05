# FlagQuest — respaldo familiar opcional

1. Crea un proyecto dedicado en Firebase (no reutilices las reglas de otra aplicación).
2. Activa Firestore Database en modo producción y Authentication > Email/password.
3. Crea manualmente un usuario adulto en Authentication. No crees usuarios para los niños.
4. Publica el archivo `firestore.rules` de este repositorio en Firestore > Rules. Verifica que ninguna regla global autorice accesos anónimos.
5. Registra una app web en Project settings y copia projectId y apiKey (configuración pública de cliente, no una clave privada de cuenta de servicio).
6. En FlagQuest, abre Pasaporte > Zona de adultos, configura el PIN local y entra a Respaldo familiar. Introduce los dos valores y accede con el usuario adulto.
7. Guarda explícitamente un respaldo del perfil que corresponde al iPad. En el otro dispositivo inicia sesión con el mismo adulto, selecciona el mismo perfil y restaura después de verificar la fecha del respaldo.

El modo test se excluye. El token solo reside en memoria. No se transmiten PIN, contraseña persistida ni nombres configurados de perfiles. El respaldo no es sincronización automática en segundo plano; evita sobrescribir un progreso remoto que cambió desde la última lectura. Antes de la primera prueba, exporta el progreso local desde Pasaporte. No se ha desplegado el proyecto ni probado contra Firebase real.
