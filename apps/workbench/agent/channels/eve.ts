import { eveChannel } from 'eve/channels/eve'
import { ownerAuth } from '../../lib/auth'
export default eveChannel({ auth: ownerAuth })
