---
summary: Una aplicación web en Jakarta EE que se despliega sola. Cada push a la rama principal se compila, se prueba y se publica en Azure.
images:
  - src: ../../../assets/skillswap.png
    alt: Página de inicio de sesión de SkillSwap, con un formulario que pide correo y contraseña
    caption: La página de inicio de sesión de la aplicación desplegada.
---
## El problema

Muchas personas podrían enseñar algo y quieren aprender otra cosa, pero no tienen una forma fácil de encontrarse. En SkillSwap cada persona registra las habilidades que ofrece y las que busca, y puede buscar a otras personas por habilidad.

## Mi parte

Fue un proyecto universitario en equipo. Armé la estructura del proyecto y el pipeline de Azure DevOps, conecté la aplicación a su base de datos y escribí las entidades que modelan las habilidades y sus categorías.

## Cómo funciona

La aplicación usa Jakarta Servlets, JSP y Hibernate, sin un framework de más alto nivel como Spring. Los servlets atienden las peticiones, los objetos de acceso a datos hablan con la base, y unos objetos de transferencia pequeños llevan los datos a las vistas para que las páginas nunca toquen las entidades.

## Decisiones que vale la pena explicar

### Nada se despliega si las pruebas fallan

El pipeline tiene dos etapas. La primera compila la aplicación, ejecuta las pruebas de JUnit y la empaqueta. La segunda la despliega en Azure App Service, y solo se ejecuta si la primera terminó bien.

### El mismo paquete funciona en todas partes

La dirección y las credenciales de la base de datos llegan como variables de entorno del servidor. Si no existen, la aplicación usa su configuración local. Así las contraseñas de producción quedan fuera del código, y el paquete que probamos es el mismo que desplegamos.

### Un perfil se guarda completo o no se guarda

Al actualizar un perfil se reemplazan todas las habilidades ofrecidas y buscadas dentro de una sola transacción. Si algo falla a la mitad, se revierte, y nadie queda con medio perfil.
