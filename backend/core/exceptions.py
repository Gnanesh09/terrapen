from fastapi import HTTPException


class PipelineNotFound(HTTPException):
    def __init__(self, pipeline_id: str):
        super().__init__(status_code=404, detail=f"Pipeline '{pipeline_id}' not found")


class InvalidGateDecision(HTTPException):
    def __init__(self):
        super().__init__(status_code=400, detail="Decision must be: accept | reject | modify")


class AdapterNotFound(HTTPException):
    def __init__(self, channel: str):
        super().__init__(status_code=404, detail=f"No adapter registered for channel: '{channel}'")


class RSEExtractionFailed(HTTPException):
    def __init__(self, reason: str = ""):
        super().__init__(status_code=500, detail=f"RSE cognition extraction failed. {reason}")


class ArticleNotFound(HTTPException):
    def __init__(self, article_id: str):
        super().__init__(status_code=404, detail=f"Article '{article_id}' not found")
