<?php

use CodeIgniter\Test\CIUnitTestCase;
use Config\Filters;

/**
 * @internal
 */
final class SecurityConfigurationTest extends CIUnitTestCase
{
    public function testPrivateResponsesAreNotGloballyPageCached(): void
    {
        $filters = new Filters();

        $this->assertNotContains('pagecache', $filters->required['before']);
        $this->assertNotContains('pagecache', $filters->required['after']);
    }

    public function testSecureHeadersAreAppliedGlobally(): void
    {
        $filters = new Filters();

        $this->assertContains('secureheaders', $filters->globals['after']);
    }
}
