<?php
/**
 * Job folder locations and hardening (PRD FR-2, §10).
 *
 * @package Ai2Kit
 */

namespace ModinaTheme\Ai2Kit\Services;

defined( 'ABSPATH' ) || exit;

/**
 * Paths.
 */
final class Paths {

	const UUID_RE = '/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/';

	/**
	 * Our folder in the uploads directory (the plugin slug).
	 */
	const UPLOADS_FOLDER = 'ai-html-2-element';

	/**
	 * Absolute path of the jobs root, without trailing slash.
	 *
	 * @return string
	 */
	public static function jobs_root() {
		$uploads = wp_upload_dir( null, false );
		return untrailingslashit( $uploads['basedir'] ) . '/' . self::UPLOADS_FOLDER . '/jobs';
	}

	/**
	 * Job directory.
	 *
	 * @param string $uuid Job UUID.
	 * @return string
	 */
	public static function job_dir( $uuid ) {
		self::assert_uuid( $uuid );
		return self::jobs_root() . '/' . $uuid;
	}

	/**
	 * Job URL. Job files are never served from the uploads folder (it denies direct
	 * access): an administrator's browser loads them through Preview, which checks
	 * the login.
	 *
	 * @param string $uuid Job UUID.
	 * @return string
	 */
	public static function job_url( $uuid ) {
		self::assert_uuid( $uuid );
		return untrailingslashit( rest_url( Preview::ROUTE_BASE . '/' . $uuid ) );
	}

	/**
	 * Guard against path injection through the UUID.
	 *
	 * @param string $uuid Job UUID.
	 * @throws \InvalidArgumentException When the UUID is malformed.
	 * @return void
	 */
	public static function assert_uuid( $uuid ) {
		if ( ! is_string( $uuid ) || ! preg_match( self::UUID_RE, $uuid ) ) {
			throw new \InvalidArgumentException( 'Invalid job id.' );
		}
	}

	/**
	 * Create the jobs root with index guards and deny-all rules.
	 *
	 * @return bool
	 */
	public static function ensure_jobs_root() {
		$root = self::jobs_root();
		if ( ! wp_mkdir_p( $root ) ) {
			return false;
		}
		$parent = dirname( $root );
		foreach ( array( $parent, $root ) as $dir ) {
			if ( ! file_exists( $dir . '/index.php' ) ) {
				file_put_contents( $dir . '/index.php', "<?php\n// Silence is golden.\n" ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_file_put_contents
			}
		}
		$htaccess = $parent . '/.htaccess';
		if ( ! file_exists( $htaccess ) ) {
			file_put_contents( $htaccess, self::htaccess_rules() ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_file_put_contents
		}
		return true;
	}

	/**
	 * Apache rules: no direct access at all (files are served by Preview to
	 * administrators only), never execute scripts, never list directories.
	 *
	 * @return string
	 */
	public static function htaccess_rules() {
		return <<<'HT'
# Uploaded sites are private: they are served to administrators by the plugin, never directly.
Options -Indexes -ExecCGI
<IfModule mod_authz_core.c>
	Require all denied
</IfModule>
<IfModule !mod_authz_core.c>
	Order allow,deny
	Deny from all
</IfModule>
<IfModule mod_php.c>
	php_flag engine off
</IfModule>
<IfModule mod_php7.c>
	php_flag engine off
</IfModule>

HT;
	}

	/**
	 * Recursively delete a directory inside the jobs root only.
	 *
	 * @param string $dir Directory.
	 * @return bool
	 */
	public static function remove_dir( $dir ) {
		$root = realpath( self::jobs_root() );
		$real = realpath( $dir );
		if ( ! $root || ! $real || 0 !== strpos( $real, $root . DIRECTORY_SEPARATOR ) ) {
			return false;
		}
		$items = new \RecursiveIteratorIterator(
			new \RecursiveDirectoryIterator( $real, \FilesystemIterator::SKIP_DOTS ),
			\RecursiveIteratorIterator::CHILD_FIRST
		);
		foreach ( $items as $item ) {
			if ( $item->isDir() && ! $item->isLink() ) {
				rmdir( $item->getPathname() ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_rmdir
			} else {
				wp_delete_file( $item->getPathname() );
			}
		}
		return rmdir( $real ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_rmdir
	}
}
