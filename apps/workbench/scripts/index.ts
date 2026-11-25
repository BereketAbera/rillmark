import { refreshIndex } from '../lib/retrieval'
import { database } from '../lib/database'
try { console.log(await refreshIndex()) } finally { await database().end() }
