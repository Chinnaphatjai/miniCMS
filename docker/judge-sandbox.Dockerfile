FROM alpine:3.19

# Install compilers and runtimes for C, C++, Python, Java, and C#
RUN apk add --no-cache \
    gcc \
    g++ \
    python3 \
    openjdk21-jre \
    dotnet8-sdk \
    bash

WORKDIR /src
CMD ["sh"]
