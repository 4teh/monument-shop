# Один образ із сайтом та API: зібраний React лежить у wwwroot, його віддає ASP.NET Core
FROM node:22-alpine AS ui
WORKDIR /ui
COPY monument.ui/package.json monument.ui/package-lock.json ./
RUN npm ci
COPY monument.ui/ ./
# Порожня адреса: API на тому самому домені, що й сайт
ENV VITE_API_BASE_URL=""
# VITE_DEMO=true показує на сайті позначку "Демонстраційний проєкт"
ARG VITE_DEMO=false
ENV VITE_DEMO=$VITE_DEMO
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS api
WORKDIR /src
COPY Monument.api/Monument.api/Monument.api.csproj ./
RUN dotnet restore
COPY Monument.api/Monument.api/ ./
RUN dotnet publish -c Release -o /app --no-restore /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=api /app ./
COPY --from=ui /ui/dist ./wwwroot/
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "Monument.api.dll"]
