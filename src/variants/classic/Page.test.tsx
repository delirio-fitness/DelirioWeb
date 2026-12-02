import { describeLandingContract } from '../../landing/contract';
import Page from './Page';

/**
 * The classic page is held to the same contract as every new design, except
 * where it honestly cannot pass. It is slated for deletion, so these are
 * skipped rather than fixed — and never loosened in the contract itself.
 */
describeLandingContract('classic', Page, {
  skip: {
    // Its FAQ shows three questions of one category at a time and mounts the
    // rest on click, so most structured-data answers are not in the document
    // until the visitor asks. (`classic.test.tsx` still proves every one is
    // reachable by clicking.)
    'faq-in-document': 'the paged FAQ mounts answers on click',
    // It predates `src/variants`: its root is `d3-page`, styled by the global
    // design3.css that the legal pages share.
    'root-class': 'its root class is the shared d3-page',
  },
});
