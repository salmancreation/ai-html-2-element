<?php
/**
 * Serves an uploaded site's files to the administrator converting it.
 *
 * Uploaded sites are kept in the uploads folder with direct access denied. The
 * converter renders them in a same-origin iframe, so their HTML, scripts and
 * assets are served here — only to a logged-in user who can manage options,
 * only from inside that job's folder, and never executed on the server.
 *
 * The iframe loads sub-resources by plain URL (no REST nonce), so the login is
 * read from the logged-in cookie. Requests are read-only GETs.
 *
 * @package Ai2Kit
 */

namespace ModinaTheme\Ai2Kit\Services;

use WP_Error;
use WP_HTTP_Response;
use WP_REST_Request;
use WP_REST_Response;
use WP_REST_Server;

defined( 'ABSPATH' ) || exit;

/**
 * Preview.
 */
final class Preview {

	const ROUTE_BASE = 'ai2kit/v1/preview';

	/**
	 * Content types by extension. Anything else is sent as a download type.
	 */
	const TYPES = array(
		'html'        => 'text/html; charset=utf-8',
		'htm'         => 'text/html; charset=utf-8',
		'js'          => 'text/javascript; charset=utf-8',
		'mjs'         => 'text/javascript; charset=utf-8',
		'css'         => 'text/css; charset=utf-8',
		'json'        => 'application/json',
		'map'         => 'application/json',
		'webmanifest' => 'application/manifest+json',
		'txt'         => 'text/plain; charset=utf-8',
		'xml'         => 'application/xml',
		'svg'         => 'image/svg+xml',
		'png'         => 'image/png',
		'jpg'         => 'image/jpeg',
		'jpeg'        => 'image/jpeg',
		'gif'         => 'image/gif',
		'webp'        => 'image/webp',
		'avif'        => 'image/avif',
		'ico'         => 'image/x-icon',
		'bmp'         => 'image/bmp',
		'woff'        => 'font/woff',
		'woff2'       => 'font/woff2',
		'ttf'         => 'font/ttf',
		'otf'         => 'font/otf',
		'eot'         => 'application/vnd.ms-fontobject',
		'mp4'         => 'video/mp4',
		'webm'        => 'video/webm',
		'ogg'         => 'audio/ogg',
		'mp3'         => 'audio/mpeg',
		'wav'         => 'audio/wav',
		'wasm'        => 'application/wasm',
		'pdf'         => 'application/pdf',
	);

	/**
	 * The file resolved for the current request.
	 *
	 * @var string|null
	 */
	private static $file = null;

	/**
	 * Register the route and the raw-file output.
	 *
	 * @return void
	 */
	public static function register() {
		register_rest_route(
			'ai2kit/v1',
			'/preview/(?P<uuid>[0-9a-f-]{36})/(?P<path>.+)',
			array(
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => array( self::class, 'serve' ),
				'permission_callback' => array( self::class, 'can_view' ),
				'args'                => array(
					'uuid' => array(
						'type'     => 'string',
						'required' => true,
					),
					'path' => array(
						'type'     => 'string',
						'required' => true,
					),
				),
			)
		);
		add_filter( 'rest_pre_serve_request', array( self::class, 'output' ), 10, 4 );
	}

	/**
	 * Only administrators. The REST API ignores the login cookie without a nonce,
	 * which an iframe's sub-resources can't send, so the cookie is validated here.
	 *
	 * @return bool|WP_Error
	 */
	public static function can_view() {
		$user_id = current_user_can( 'manage_options' ) ? get_current_user_id() : (int) wp_validate_auth_cookie( '', 'logged_in' );
		if ( $user_id && user_can( $user_id, 'manage_options' ) ) {
			return true;
		}
		return new WP_Error( 'ai2kit_forbidden', __( 'Sorry, you are not allowed to view this file.', 'ai-html-2-element' ), array( 'status' => rest_authorization_required_code() ) );
	}

	/**
	 * Resolve the file inside the job folder.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 */
	public static function serve( WP_REST_Request $request ) {
		$file = self::resolve( (string) $request['uuid'], (string) $request['path'] );
		if ( ! $file ) {
			return new WP_Error( 'ai2kit_not_found', __( 'File not found.', 'ai-html-2-element' ), array( 'status' => 404 ) );
		}
		self::$file = $file;
		return new WP_REST_Response( null, 200 );
	}

	/**
	 * A job file's absolute path, or null when it doesn't exist, is outside the
	 * job folder, or is a type that is never served.
	 *
	 * @param string $uuid Job UUID.
	 * @param string $path Path relative to the job folder.
	 * @return string|null
	 */
	public static function resolve( $uuid, $path ) {
		if ( ! preg_match( Paths::UUID_RE, $uuid ) ) {
			return null;
		}
		$root = realpath( Paths::job_dir( $uuid ) );
		if ( ! $root ) {
			return null;
		}
		foreach ( array_unique( array( $path, rawurldecode( $path ) ) ) as $candidate ) {
			$candidate = ltrim( str_replace( '\\', '/', $candidate ), '/' );
			if ( '' === $candidate || false !== strpos( $candidate, "\0" ) || preg_match( ZipIngest::BLOCKED, $candidate ) ) {
				continue;
			}
			$real = realpath( $root . '/' . $candidate );
			if ( $real && is_file( $real ) && 0 === strpos( $real, $root . DIRECTORY_SEPARATOR ) ) {
				return $real;
			}
		}
		return null;
	}

	/**
	 * Send the file instead of JSON.
	 *
	 * @param bool             $served  Whether the request was already served.
	 * @param WP_HTTP_Response $result  Response.
	 * @param WP_REST_Request  $request Request.
	 * @param WP_REST_Server   $server  Server.
	 * @return bool
	 */
	public static function output( $served, $result, $request, $server ) {
		$file = self::$file;
		if ( $served || null === $file || 200 !== $result->get_status() || 0 !== strpos( $request->get_route(), '/' . self::ROUTE_BASE . '/' ) || ! is_file( $file ) ) {
			return $served;
		}
		self::$file = null;
		$ext        = strtolower( pathinfo( $file, PATHINFO_EXTENSION ) );
		$type       = self::TYPES[ $ext ] ?? 'application/octet-stream';
		$server->send_header( 'Content-Type', $type );
		$server->send_header( 'Content-Length', (string) filesize( $file ) );
		$server->send_header( 'X-Content-Type-Options', 'nosniff' );
		$server->send_header( 'X-Frame-Options', 'SAMEORIGIN' );
		$server->send_header( 'X-Robots-Tag', 'noindex, nofollow' );
		$server->send_header( 'Cache-Control', 'private, max-age=600' );
		if ( 0 === strpos( $type, 'text/html' ) ) {
			// Same sandbox as the injected meta tag: no requests to other sites, no form posts.
			$server->send_header( 'Content-Security-Policy', "connect-src 'self' data: blob:; form-action 'none'; base-uri 'self'" );
		}
		readfile( $file ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_readfile -- Streams a static file from the job folder.
		return true;
	}
}
