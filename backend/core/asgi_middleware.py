class SimpleASGIMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] == "http":
            print("ASGI Middleware: Hit")

        # Call the next ASGI application in the stack
        await self.app(scope, receive, send)

        