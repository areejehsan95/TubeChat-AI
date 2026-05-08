// readme.md
// // const documents = [];

// function addDocument(content, embedding) {
//   documents.push({
//     id: documents.length + 1,
//     content,
//     embedding
//   });
// }

// function search(queryEmbedding) {
//   return documents
//     .map(doc => ({
//       ...doc,
//       similarity: cosineSimilarity(
//         doc.embedding,
//         queryEmbedding
//       )
//     }))
//     .sort((a, b) => b.similarity - a.similarity);
// }
