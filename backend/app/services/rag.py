import chromadb
from sentence_transformers import SentenceTransformer
from langchain_text_splitters import RecursiveCharacterTextSplitter

chroma_client = chromadb.PersistentClient(path="./chroma_data")
embedding_model = SentenceTransformer("all-MiniLM-L6-v2")

text_splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)


def get_tenant_collection(tenant_id: str):
    collection_name = f"tenant_{tenant_id.replace('-', '')}"
    return chroma_client.get_or_create_collection(name=collection_name)


def add_document_to_tenant_store(tenant_id: str, doc_id: str, text: str):
    chunks = text_splitter.split_text(text)
    if not chunks:
        return

    embeddings = embedding_model.encode(chunks).tolist()
    collection = get_tenant_collection(tenant_id)

    ids = [f"{doc_id}_{i}" for i in range(len(chunks))]
    collection.add(
        ids=ids,
        embeddings=embeddings,
        documents=chunks,
        metadatas=[{"doc_id": doc_id} for _ in chunks],
    )


def retrieve_relevant_chunks(tenant_id: str, query_text: str, top_k: int = 3) -> list[str]:
    collection = get_tenant_collection(tenant_id)
    if collection.count() == 0:
        return []

    query_embedding = embedding_model.encode([query_text]).tolist()
    results = collection.query(query_embeddings=query_embedding, n_results=min(top_k, collection.count()))
    return results["documents"][0] if results["documents"] else []