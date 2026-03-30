set -euo pipefail

current_dir="$(pwd)"
env_file="${current_dir}/.env"
frontend_file="${current_dir}/src/frontend/index.html"

if [[ ! -f "${env_file}" ]]; then
    echo "Missing env file: ${env_file}" >&2
    exit 1
fi

if [[ ! -f "${frontend_file}" ]]; then
    echo "Missing frontend file: ${frontend_file}" >&2
    exit 1
fi

backend_host="$(
    grep -E '^BACKEND_HOST=' "${env_file}" | tail -n 1 | cut -d '=' -f 2-
)"

if [[ -z "${backend_host}" ]]; then
    echo "BACKEND_HOST is not set in ${env_file}" >&2
    exit 1
fi

if [[ "${backend_host}" == \"*\" && "${backend_host}" == *\" ]]; then
    backend_host="${backend_host:1:-1}"
elif [[ "${backend_host}" == \'*\' && "${backend_host}" == *\' ]]; then
    backend_host="${backend_host:1:-1}"
fi

escaped_backend_host="$(printf '%s' "${backend_host}" | sed 's/[&|]/\\&/g')"

sed -i "s|{{BACKEND_HOST}}|${escaped_backend_host}|g" "${frontend_file}"

echo "Replaced {{BACKEND_HOST}} in ${frontend_file}"
