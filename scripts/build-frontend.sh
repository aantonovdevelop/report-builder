podman rmi report-builder-frontend
podman build -t report-builder-frontend -f Frontend.Dockerfile .
podman run --replace --name report-builder-frontend -d -p 5000:80 report-builder-frontend
