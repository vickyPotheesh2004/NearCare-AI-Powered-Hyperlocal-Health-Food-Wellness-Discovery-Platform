from fastapi import HTTPException, status


class NearCareError(Exception):
    def __init__(self, code: str, message: str, http_status: int = status.HTTP_400_BAD_REQUEST):
        self.code = code
        self.message = message
        self.http_status = http_status
        super().__init__(message)


def provider_not_configured(provider: str) -> NearCareError:
    return NearCareError(
        "PROVIDER_NOT_CONFIGURED",
        f"{provider} is not configured. Add its server environment key to enable live search.",
        status.HTTP_503_SERVICE_UNAVAILABLE,
    )


def as_http_exception(error: NearCareError, request_id: str) -> HTTPException:
    return HTTPException(
        status_code=error.http_status,
        detail={"code": error.code, "message": error.message, "request_id": request_id},
    )
