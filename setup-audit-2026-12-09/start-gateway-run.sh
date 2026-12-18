set -e
docker rm -f langfuse-ai-gateway
docker run -d --name langfuse-ai-gateway \
  --restart unless-stopped \
  --network langfuse-network \
  -p 3031:3031 \
  -e 'LANGFUSE_AI_GATEWAY_WEB_URL=http://host.docker.internal:3000' -e 'LANGFUSE_AI_GATEWAY_ALLOW_HTTP_WEB_URL=true' -e 'LANGFUSE_AI_GATEWAY_REDIS_AUTH=myredissecret' -e 'BUILD_ID=240e2d0830ea1875a15ee615bcd51d1255350a9e' -e 'LANGFUSE_AI_GATEWAY_SERVICE_KEY=607246907dd34fce75fea9355fabff009135d6953d1263a1880e615fdb08ed1d' -e 'LANGFUSE_AI_GATEWAY_REDIS_URL=redis://langfuse-redis:6379' -e 'LANGFUSE_AI_GATEWAY_JWT_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----
MIGHAgEAMBMGByqGSM49AgEGCCqGSM49AwEHBG0wawIBAQQgaX84GaBqyoVucD9O
t3/L8hzOBI8meAmU+pW99AHFp2OhRANCAAQDzAfIqTB+8DlBFn2V7mjHCQ8b827h
ojYGYmLNSBCDk4VxZYZC/XtMvcQhOL9w+a4xyax6ilxAiwPlWEkEk94s
-----END PRIVATE KEY-----' -e 'LANGFUSE_AI_GATEWAY_LISTEN_ADDRESS=0.0.0.0:3031' -e 'container=oci' -e 'PATH=C:\Program Files\Git\usr\local\sbin;C:\Program Files\Git\usr\local\bin;C:\Program Files\Git\usr\sbin;C:\Program Files\Git\usr\bin;C:\Program Files\Git\sbin;C:\Program Files\Git\usr\bin' -e 'LANGFUSE_LLM_CONNECTION_ALLOWED_HOSTS=api.deepseek.com,api.teamorouter.com' \
  docker.langfuse.com/langfuse/ai-gateway:4
