from typing import Any, Generic, Sequence, TypeVar, Optional, List
from pydantic import BaseModel

ModelType = TypeVar("ModelType")
CreateSchemaType = TypeVar("CreateSchemaType", bound=BaseModel)
UpdateSchemaType = TypeVar("UpdateSchemaType", bound=BaseModel)

class IRepository(Generic[ModelType, CreateSchemaType, UpdateSchemaType]):
    async def get(self, id: Any) -> Optional[ModelType]:
        pass

    async def get_multi(self, *, skip: int = 0, limit: int = 100) -> Sequence[ModelType]:
        pass

    async def create(self, *, obj_in: CreateSchemaType) -> ModelType:
        pass

    async def update(self, *, db_obj: ModelType, obj_in: UpdateSchemaType | dict[str, Any]) -> ModelType:
        pass

    async def delete(self, *, id: Any) -> ModelType:
        pass
