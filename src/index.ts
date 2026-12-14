// Card modules are imported below; each one registers itself via registerCard.
// import './cards/<name>';
import './cards/action';
import './cards/button';
import './cards/camera';
import './cards/clock';
import './cards/control';
import './cards/countdown';
import './cards/covers';
import './cards/docker-table';
import './cards/event-log';
import './cards/fan';
import './cards/gallery';
import './cards/gauges';
import './cards/header';
import './cards/kv';
import './cards/lan-devices';
import './cards/matrix';
import './cards/number';
import './cards/panel';
import './cards/restart-button';
import './cards/select';
import './cards/setpoint';
import './cards/switchboard';
import './cards/tile';
import './cards/uplink';
import './cards/vacuum';
import './cards/wg-peers';
import './strategy/dashboard';

// eslint-disable-next-line no-console -- the version banner tells users which build Home Assistant loaded.
console.info(`BOBER-TERMINAL-CARDS ${__VERSION__}`);

export {};
