"""Structured logging configuration.

Uses structlog for consistent, machine-readable logs in production
and human-friendly colored output in development.
"""

import logging
import sys

import structlog


def setup_logging(environment: str) -> None:
    """Configure structlog based on the runtime environment.

    Args:
        environment: One of 'development', 'testing', 'production'.
            - development: colored console output for readability.
            - testing: minimal output to reduce noise.
            - production: JSON format for log aggregation.
    """
    shared_processors: list[structlog.types.Processor] = [
        structlog.contextvars.merge_contextvars,
        structlog.processors.add_log_level,
        structlog.processors.StackInfoRenderer(),
        structlog.dev.set_exc_info,
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.CallsiteParameterAdder(
            parameters=[
                structlog.processors.CallsiteParameter.FILENAME,
                structlog.processors.CallsiteParameter.FUNC_NAME,
                structlog.processors.CallsiteParameter.LINENO,
            ]
        ),
    ]

    if environment == "production":
        renderer: structlog.types.Processor = structlog.processors.JSONRenderer()
    else:
        renderer = structlog.dev.ConsoleRenderer(colors=(environment == "development"))

    structlog.configure(
        processors=[
            *shared_processors,
            structlog.processors.format_exc_info,
            renderer,
        ],
        wrapper_class=structlog.make_filtering_bound_logger(logging.INFO),
        context_class=dict,
        logger_factory=structlog.PrintLoggerFactory(file=sys.stderr),
        cache_logger_on_first_use=True,
    )


def get_logger(name: str) -> structlog.stdlib.BoundLogger:
    """Return a bound logger with the given name.

    Args:
        name: Logger name, typically the module name (__name__).

    Returns:
        A structlog BoundLogger instance.
    """
    return structlog.get_logger(name)
