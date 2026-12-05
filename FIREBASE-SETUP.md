# FlagQuest — sincronización familiar (v2)

## Configuración inicial (una sola vez por proyecto)
1. En https://console.firebase.google.com/ crea un proyecto dedicado.
2. Habilita Firestore Database en modo producción y Authentication > Email/password.
3. Publica `firestore.rules` en Firestore > Rules. No uses reglas abiertas. La regla restringe cada ruta a la UID autenticada y a los perfiles learn y kid2. Test nunca se escribe.
4. Registra una aplicación web en Project settings. Copia **projectId** y **apiKey** de la configuración web. No compartas claves privadas de cuentas de servicio ni contraseñas.
5. Opcional: rellena `cloud-config.json` con estos dos valores públicos de configuración de cliente para que todos los dispositivos usen el mismo proyecto automáticamente. Sin este paso, el adulto puede introducirlos en el panel local.
6. Crea manualmente una cuenta adulta distinta por familia en Authentication (Email/password). Usa una cuenta dedicada de familia para sus dispositivos de confianza, no la contraseña personal de un padre. No se requieren cuentas infantiles. Esta versión no incluye invitaciones ni dos cuentas adultas independientes dentro de la misma familia.

## Conectar los dispositivos
1. Primero exporta los progresos locales importantes desde Pasaporte > Zona de adultos.
2. En el dispositivo que tiene el progreso que quieres conservar, abre Pasaporte > Zona de adultos > Familia y sincronización. Configura Firebase si se solicita e inicia sesión con la cuenta adulta.
3. Activa «Importar el progreso local existente a esta familia» únicamente si esos datos pertenecen a esa familia. Se copiarán los dos perfiles al espacio local de la cuenta, sin borrar los perfiles locales originales. Si la nube ya tiene otro progreso, se requiere comparar ambas versiones.
4. Renombra Explorador 1 y Explorador 2 desde Perfiles y control de progreso. Los nombres se sincronizan como apodos de perfil, sin incorporarse al código público.
5. En los demás iPads o iPhones, usa la misma cuenta familiar. NO actives la importación local si quieres recibir el progreso que ya está en la nube.
6. Espera a que el indicador diga «Familia conectada · sincronizado» antes de cambiar de dispositivo. Los cambios se envían aproximadamente un segundo después de la última acción cuando la app está abierta y conectada. También consulta al abrir, al regresar a primer plano y cada 30 segundos. iOS puede suspender JavaScript al cerrar la app; no es sincronización en segundo plano.
7. Los cambios sin conexión se conservan localmente y se reintentan al regresar. Si dos dispositivos modifican el mismo dato, el motor combina cambios independientes y ciertas colecciones con adiciones compatibles; ante cambios incompatibles (incluidos puntos o partidas simultáneas) pide al adulto revisar ambas versiones. Las escrituras usan precondiciones de revisión de Firestore. No suma puntos concurrentes de forma especulativa.
8. Al elegir una versión se conserva una copia local de ambas; también pueden exportarse antes de resolver. Las cuentas distintas tienen rutas y prefijos locales distintos. Desconectar devuelve al espacio local sin borrar la copia familiar. No se debe considerar el PIN local como una barrera de seguridad contra alguien con acceso al dispositivo o a las herramientas del navegador.

La sesión de Firebase se mantiene mediante un token de renovación en el almacenamiento del navegador de confianza, previa confirmación. No se guarda la contraseña. Cerrar sesión quita la sesión de este dispositivo, no revoca los tokens de otros dispositivos. La configuración pública de cliente no es una credencial administrativa. El modo pruebas permanece local. Las fotos y catálogos geográficos no se suben a Firestore.

Referencias: https://firebase.google.com/docs/reference/rest/auth/ y https://firebase.google.com/docs/firestore/reference/rest/v1/Precondition.

**Estado:** cliente y reglas disponibles en el repositorio; falta crear/configurar el proyecto, publicar las reglas, crear las cuentas adultas y verificar el flujo con Firebase y Safari reales. No hay sincronización operativa mientras cloud-config.json esté vacío y no se configure una conexión local.
