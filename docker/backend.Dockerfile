# Build Stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy all project files and restore
COPY ["backend/MiniCMS.Domain/MiniCMS.Domain.csproj", "backend/MiniCMS.Domain/"]
COPY ["backend/MiniCMS.Application/MiniCMS.Application.csproj", "backend/MiniCMS.Application/"]
COPY ["backend/MiniCMS.Infrastructure/MiniCMS.Infrastructure.csproj", "backend/MiniCMS.Infrastructure/"]
COPY ["backend/MiniCMS.API/MiniCMS.API.csproj", "backend/MiniCMS.API/"]
RUN dotnet restore "backend/MiniCMS.API/MiniCMS.API.csproj"

# Copy full source and compile
COPY backend/ backend/
WORKDIR "/src/backend/MiniCMS.API"
RUN dotnet publish "MiniCMS.API.csproj" -c Release -o /app/publish

# Production Stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
COPY --from=build /app/publish .

# Expose port 5000 (standard in appsettings)
EXPOSE 5000
ENV ASPNETCORE_URLS=http://+:5000
ENV ASPNETCORE_ENVIRONMENT=Production

ENTRYPOINT ["dotnet", "MiniCMS.API.dll"]
