# One image for the site and the API: ASP.NET Core serves the built React app from wwwroot
FROM node:22-alpine AS ui
WORKDIR /ui
COPY monument.ui/package.json monument.ui/package-lock.json ./
RUN npm ci
COPY monument.ui/ ./
# Empty: the API is on the same origin as the site
ENV VITE_API_BASE_URL=""
# VITE_DEMO=true shows the demo banner on the site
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
# The app always runs behind a proxy (Caddy or Render), so take the client address from X-Forwarded-For
ENV ASPNETCORE_FORWARDEDHEADERS_ENABLED=true
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "Monument.api.dll"]
