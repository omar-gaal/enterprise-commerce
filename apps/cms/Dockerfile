
# Stage 1: Build the Umbraco application
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

WORKDIR /src

COPY UmbracoHeadlessCommerce.Cms.csproj ./
COPY Directory.Packages.props ./

RUN dotnet restore "UmbracoHeadlessCommerce.Cms.csproj"

COPY . .

RUN dotnet publish "UmbracoHeadlessCommerce.Cms.csproj" \
    -c Release \
    -o /app/publish \
    --no-restore \
    /p:UseAppHost=false

# Stage 2: Run the application
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime

WORKDIR /app

ENV ASPNETCORE_ENVIRONMENT=Production
ENV ASPNETCORE_HTTP_PORTS=8080

EXPOSE 8080

COPY --from=build /app/publish .

# Redirect Umbraco media to Railway's persistent volume
RUN mkdir -p /app/wwwroot \
    && rm -rf /app/wwwroot/media \
    && ln -s /data/media /app/wwwroot/media

ENTRYPOINT ["dotnet", "UmbracoHeadlessCommerce.Cms.dll"]
