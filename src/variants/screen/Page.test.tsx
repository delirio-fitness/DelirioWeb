import { describeLandingContract } from '../../landing/contract';
import Page from './Page';

// jest.config.cjs maps mp4 and the image types to a file stub but not webm, so
// the kit manifest's import of the loop's VP9 file is parsed as JavaScript.
// Stub it here until the config learns the extension.
jest.mock('../../assets/kit/video/loop-workout-set-iris.webm', () => 'loop-workout-set-iris.webm');

describeLandingContract('screen', Page);
