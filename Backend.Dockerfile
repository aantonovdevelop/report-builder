FROM ubuntu:latest
LABEL authors="aantonov"

ENTRYPOINT ["top", "-b"]