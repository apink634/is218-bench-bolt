import { RepairCatalog } from './domain/RepairCatalog';
import { RequestValidator } from './domain/RequestValidator';
import { StatusWorkflow } from './domain/StatusWorkflow';
import { AuthService } from './services/AuthService';
import { SystemClock } from './services/Clock';
import { EarningsService } from './services/EarningsService';
import { RequestService } from './services/RequestService';
import { BrowserKeyValueStore } from './storage/BrowserKeyValueStore';
import { LocalRequestRepository } from './storage/LocalRequestRepository';
import { SessionStore } from './storage/SessionStore';

function buildContainer() {
  const store = new BrowserKeyValueStore();
  const repository = new LocalRequestRepository(store);
  const auth = new AuthService(new SessionStore(store));
  const catalog = new RepairCatalog();
  const validator = new RequestValidator();

  return {
    auth,
    catalog,
    validator,
    requests: new RequestService(
      repository, auth, catalog, validator, new StatusWorkflow(), new SystemClock(),
      () => globalThis.crypto.randomUUID(),
    ),
    earnings: new EarningsService(repository),
  };
}

let container: ReturnType<typeof buildContainer> | undefined;

export function getContainer(): ReturnType<typeof buildContainer> {
  return container ??= buildContainer();
}
