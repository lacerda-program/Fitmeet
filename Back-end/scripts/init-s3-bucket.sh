#!/usr/bin/env bash
# Cria o bucket S3 no LocalStack para upload de imagens
set -e
aws --endpoint-url=http://localhost:4566 s3 mb s3://bootcamp-bucket 2>/dev/null || \
  aws --endpoint-url=http://localhost:4566 s3 ls s3://bootcamp-bucket >/dev/null && \
  echo "Bucket bootcamp-bucket já existe."

echo "Bucket bootcamp-bucket pronto em http://localhost:4566"
