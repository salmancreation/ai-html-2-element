<?php
/**
 * Uploaded sites: no direct access; served to administrators only.
 *
 * @package Ai2Kit
 */

use Ai2Kit\Tests\TestCase;
use ModinaTheme\Ai2Kit\Services\Paths;
use ModinaTheme\Ai2Kit\Services\Preview;

final class PreviewTest extends TestCase {

	public function test_job_files_are_private_and_served_through_the_plugin() {
		$job = $this->html_job( '<html><body><h1>Hi</h1></body></html>' );
		$this->assertStringStartsWith( rest_url( 'ai2kit/v1/preview/' . $job['uuid'] ), Paths::job_url( $job['uuid'] ) );
		$this->assertStringNotContainsString( '/uploads/', Paths::job_url( $job['uuid'] ) );
		$this->assertStringContainsString( '/uploads/ai-html-2-element/jobs', Paths::jobs_root() );
		$this->assertStringContainsString( 'Require all denied', (string) file_get_contents( dirname( Paths::jobs_root() ) . '/.htaccess' ) );
	}

	public function test_only_administrators_may_view() {
		$job   = $this->html_job();
		$route = '/preview/' . $job['uuid'] . '/index.html';
		$this->assertSame( 200, $this->rest( 'GET', $route )->get_status() );

		wp_set_current_user( self::factory()->user->create( array( 'role' => 'editor' ) ) );
		$this->assertSame( 403, $this->rest( 'GET', $route )->get_status() );
		wp_set_current_user( 0 );
		$this->assertSame( 401, $this->rest( 'GET', $route )->get_status() );
	}

	public function test_resolves_only_files_inside_the_job() {
		$job = $this->html_job();
		$dir = Paths::job_dir( $job['uuid'] );
		mkdir( $dir . '/assets' );
		file_put_contents( $dir . '/assets/a b.css', 'p{}' );
		file_put_contents( $dir . '/assets/x.php', '<?php' );

		$this->assertSame( realpath( $dir . '/index.html' ), Preview::resolve( $job['uuid'], 'index.html' ) );
		$this->assertSame( realpath( $dir . '/assets/a b.css' ), Preview::resolve( $job['uuid'], 'assets/a%20b.css' ) );
		$this->assertNull( Preview::resolve( $job['uuid'], '../../../../wp-config.php' ) );
		$this->assertNull( Preview::resolve( $job['uuid'], '..%2F..%2Findex.php' ) );
		$this->assertNull( Preview::resolve( $job['uuid'], 'assets/x.php' ) );
		$this->assertNull( Preview::resolve( $job['uuid'], 'assets' ) );
		$this->assertNull( Preview::resolve( $job['uuid'], 'missing.js' ) );
		$this->assertNull( Preview::resolve( wp_generate_uuid4(), 'index.html' ) );
		$this->assertNull( Preview::resolve( '../x', 'index.html' ) );
	}
}
