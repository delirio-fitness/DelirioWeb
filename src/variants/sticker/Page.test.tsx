import { describeLandingContract } from '../../landing/contract';
import Page from './Page';

// jest.config.cjs maps .mp4 but not .webm to its file mock, so the kit's manifest
// cannot load under Jest without this. Remove it once the base config maps .webm.
jest.mock('../../assets/kit/video/loop-workout-set-iris.webm', () => 'loop-workout-set-iris.webm');

describeLandingContract('sticker', Page);
