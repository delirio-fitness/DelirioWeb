import { describeLandingContract } from '../../landing/contract';
import Page from './Page';

// axe reads every element's computed style: seconds in jsdom on this page, and more on a busy machine.
jest.setTimeout(20000);

describeLandingContract('sticker', Page);
