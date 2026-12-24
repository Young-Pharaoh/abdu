---
summary: A Jakarta EE web app that ships itself. Every push to the main branch is built, tested and deployed to Azure.
images:
  - src: ../../../assets/skillswap.png
    alt: SkillSwap login page, with a form asking for an email address and password
    caption: The login page of the deployed app. Its interface is in Spanish.
---
## The problem

Plenty of people could teach something and want to learn something else, but have no easy way to find each other. SkillSwap lets each person register the skills they offer and the skills they want, then search for other people by skill.

## My part

This was a university team project. I set up the project structure and the Azure DevOps pipeline, connected the app to its database, and wrote the entities that model skills and categories.

## How it works

The app uses Jakarta Servlets, JSP and Hibernate, without a higher-level framework such as Spring. Servlets handle requests, data access objects talk to the database, and small transfer objects carry data to the views so that pages never touch the database entities.

## Decisions worth explaining

### Nothing deploys unless the tests pass

The pipeline has two stages. The first compiles the app, runs the JUnit tests and packages it. The second deploys to Azure App Service, and only runs if the first one succeeded.

### The same package runs everywhere

The database address and credentials come from environment variables on the server. If they aren't set, the app falls back to its local configuration. That keeps production passwords out of the code, and means the package we tested is the package we deploy.

### A skills profile is saved all at once or not at all

Updating a profile replaces every offered and wanted skill inside one transaction. If anything fails halfway, it rolls back, so nobody ends up with half a profile.
