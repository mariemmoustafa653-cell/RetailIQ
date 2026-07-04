from typing import Any, Dict, Optional

class RetailIQException(Exception):
    """Base exception for RetailIQ domain exceptions."""
    def __init__(
        self,
        message: str,
        status_code: int = 400,
        error_code: str = "bad_request",
        details: Optional[Dict[str, Any]] = None,
    ):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.error_code = error_code
        self.details = details or {}

class ResourceNotFoundException(RetailIQException):
    def __init__(self, resource_type: str, resource_id: Any):
        super().__init__(
            message=f"{resource_type} with id {resource_id} not found",
            status_code=404,
            error_code="not_found",
            details={"resource_type": resource_type, "resource_id": str(resource_id)},
        )

class ValidationException(RetailIQException):
    def __init__(self, message: str, details: Optional[Dict[str, Any]] = None):
        super().__init__(
            message=message,
            status_code=422,
            error_code="validation_error",
            details=details,
        )

class AuthenticationException(RetailIQException):
    def __init__(self, message: str = "Authentication failed"):
        super().__init__(
            message=message,
            status_code=401,
            error_code="authentication_failed",
        )

class AuthorizationException(RetailIQException):
    def __init__(self, message: str = "Not authorized to perform this action"):
        super().__init__(
            message=message,
            status_code=403,
            error_code="forbidden",
        )

class ResourceAlreadyExistsException(RetailIQException):
    def __init__(self, message: str):
        super().__init__(
            message=message,
            status_code=409,
            error_code="conflict",
        )
