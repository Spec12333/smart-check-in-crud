FROM postgres:17-alpine

ENV POSTGRES_USER=postgres \
    POSTGRES_PASSWORD=root \
    POSTGRES_DB=crud_app

EXPOSE 5432