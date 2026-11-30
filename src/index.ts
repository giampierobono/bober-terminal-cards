// Card modules are imported below; each one registers itself via registerCard.
// import './cards/<name>';
import './cards/action';
import './cards/button';
import './cards/camera';
import './cards/control';
import './cards/countdown';
import './cards/fan';
import './cards/gauges';
import './cards/gallery';
import './cards/header';
import './cards/matrix';
import './cards/kv';
import './cards/number';
import './cards/select';
import './cards/setpoint';
import './cards/switchboard';
import './cards/covers';
import './cards/tile';
import './cards/uplink';
import './cards/vacuum';

// eslint-disable-next-line no-console -- the version banner tells users which build Home Assistant loaded.
console.info(`BOBER-TERMINAL-CARDS ${__VERSION__}`);

export {};
