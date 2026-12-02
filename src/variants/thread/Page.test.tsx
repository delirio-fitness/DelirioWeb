import { describeLandingContract } from '../../landing/contract';
import Page from './Page';

// jest.config.cjs maps .mp4 but not .webm to the file stub, and the asset kit's
// index imports the loop's .webm; without this its bytes are parsed as script.
jest.mock('../../assets/kit/video/loop-workout-set-iris.webm', () => 'loop-workout-set-iris.webm');

describeLandingContract('thread', Page);
