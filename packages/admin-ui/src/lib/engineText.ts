/**
 * Translations for text produced by the conversion engine.
 *
 * The engine is pure and language-neutral: its messages are English and also
 * end up inside Elementor as internal titles. What the admin UI shows is
 * translated here, so every visible string goes through the `ai2kit` text
 * domain (PRD §7 i18n). Unknown text (a section named after its heading, a
 * page title) is content and is shown as is.
 */
import { __, _n, sprintf } from '@wordpress/i18n';

/** Section names from semantic labeling (engine: SEMANTIC_LABELS). */
function sectionLabels(): Record< string, string > {
	return {
		Header: __( 'Header', 'ai-html-2-element' ),
		Navigation: __( 'Navigation', 'ai-html-2-element' ),
		Hero: __( 'Hero', 'ai-html-2-element' ),
		'Features grid': __( 'Features grid', 'ai-html-2-element' ),
		Pricing: __( 'Pricing', 'ai-html-2-element' ),
		Testimonials: __( 'Testimonials', 'ai-html-2-element' ),
		FAQ: __( 'FAQ', 'ai-html-2-element' ),
		'Call to action': __( 'Call to action', 'ai-html-2-element' ),
		Footer: __( 'Footer', 'ai-html-2-element' ),
		Gallery: __( 'Gallery', 'ai-html-2-element' ),
		Stats: __( 'Stats', 'ai-html-2-element' ),
		Team: __( 'Team', 'ai-html-2-element' ),
		Logos: __( 'Logos', 'ai-html-2-element' ),
		Blog: __( 'Blog', 'ai-html-2-element' ),
		Section: __( 'Section', 'ai-html-2-element' ),
	};
}

/** A section's display name. Numbered repeats ("Features grid 2") keep their number. */
export function sectionLabel( label: string ): string {
	const m = /^(.*?)(?: (\d+))?$/.exec( label );
	const base = m?.[ 1 ] ?? label;
	const num = m?.[ 2 ];
	const t = sectionLabels()[ base ];
	if ( ! t ) return label;
	if ( ! num ) return t;
	return sprintf(
		/* translators: 1: section name, 2: its number among sections with the same name. */
		__( '%1$s %2$s', 'ai-html-2-element' ),
		t,
		num
	);
}

/** Widget counts → "2 headings, text, 3 buttons". */
export function widgetSummary( widgets: Record< string, number > ): string {
	const names: Record< string, ( n: number ) => string > = {
		/* translators: %d: number of headings. */
		heading: ( n ) => sprintf( _n( '%d heading', '%d headings', n, 'ai-html-2-element' ), n ),
		/* translators: %d: number of text blocks. */
		'text-editor': ( n ) => sprintf( _n( '%d text', '%d texts', n, 'ai-html-2-element' ), n ),
		/* translators: %d: number of buttons. */
		button: ( n ) => sprintf( _n( '%d button', '%d buttons', n, 'ai-html-2-element' ), n ),
		/* translators: %d: number of images. */
		image: ( n ) => sprintf( _n( '%d image', '%d images', n, 'ai-html-2-element' ), n ),
		/* translators: %d: number of icons. */
		icon: ( n ) => sprintf( _n( '%d icon', '%d icons', n, 'ai-html-2-element' ), n ),
		/* translators: %d: number of icon lists. */
		'icon-list': ( n ) => sprintf( _n( '%d icon list', '%d icon lists', n, 'ai-html-2-element' ), n ),
		/* translators: %d: number of videos. */
		video: ( n ) => sprintf( _n( '%d video', '%d videos', n, 'ai-html-2-element' ), n ),
		/* translators: %d: number of dividers. */
		divider: ( n ) => sprintf( _n( '%d divider', '%d dividers', n, 'ai-html-2-element' ), n ),
		/* translators: %d: number of accordions. */
		'nested-accordion': ( n ) => sprintf( _n( '%d accordion', '%d accordions', n, 'ai-html-2-element' ), n ),
		/* translators: %d: number of HTML blocks. */
		html: ( n ) => sprintf( _n( '%d HTML block', '%d HTML blocks', n, 'ai-html-2-element' ), n ),
	};
	// Atomic (v4) elements count as their classic equivalents.
	const alias: Record< string, string > = { 'e-heading': 'heading', 'e-paragraph': 'text-editor', 'e-button': 'button', 'e-image': 'image', 'e-svg': 'icon', 'e-divider': 'divider', 'e-youtube': 'video' };
	const merged: Record< string, number > = {};
	for ( const [ k, n ] of Object.entries( widgets ) ) {
		const key = alias[ k ] ?? k;
		if ( names[ key ] ) merged[ key ] = ( merged[ key ] ?? 0 ) + n;
	}
	return Object.entries( merged )
		.sort( ( a, b ) => b[ 1 ] - a[ 1 ] )
		.map( ( [ k, n ] ) => names[ k ]!( n ) )
		.join( ', ' );
}

/** Why an element was kept as HTML. */
function reason( r: string ): string {
	const tag = /^No Elementor widget for <([a-z0-9-]+)>$/.exec( r );
	/* translators: %s: HTML tag name, e.g. <table>. */
	if ( tag ) return sprintf( __( 'no Elementor widget for <%s>', 'ai-html-2-element' ), tag[ 1 ] );
	const map: Record< string, string > = {
		'Embedded frame': __( 'embedded frame', 'ai-html-2-element' ),
		'Forms are not converted': __( 'forms are not converted', 'ai-html-2-element' ),
		'switched to HTML in review': __( 'switched to HTML in review', 'ai-html-2-element' ),
		'Unrecognized block': __( 'unrecognized block', 'ai-html-2-element' ),
	};
	return map[ r ] ?? r;
}

/** A section warning from the engine. */
export function warningText( w: string ): string {
	const kept = /^Kept as HTML — (.+)\.$/.exec( w );
	/* translators: %s: the reason, e.g. "embedded frame". */
	if ( kept ) return sprintf( __( 'Kept as HTML — %s.', 'ai-html-2-element' ), reason( kept[ 1 ]! ) );
	const map: Record< string, string > = {
		'Some styles no Elementor control covers were kept as scoped CSS.': __( 'Some styles no Elementor control covers were kept as scoped CSS.', 'ai-html-2-element' ),
		'Some accordion answers were empty in the source.': __( 'Some accordion answers were empty in the source.', 'ai-html-2-element' ),
		"Collapsed accordion answers couldn't be opened while converting, so they weren't captured. Add them in Elementor.": __( "Collapsed accordion answers couldn't be opened while converting, so they weren't captured. Add them in Elementor.", 'ai-html-2-element' ),
		'Only the open tab was captured. The other tabs are kept as static content.': __( 'Only the open tab was captured. The other tabs are kept as static content.', 'ai-html-2-element' ),
		'Carousel slides are kept as static content.': __( 'Carousel slides are kept as static content.', 'ai-html-2-element' ),
		'Custom icon uploaded as SVG.': __( 'Custom icon uploaded as SVG.', 'ai-html-2-element' ),
	};
	return map[ w ] ?? w;
}


/** The detected source type. */
export function sourceLabel( type: string, fallback: string ): string {
	const map: Record< string, string > = {
		source: __( 'Project source (not built)', 'ai-html-2-element' ),
		'next-export': fallback.startsWith( 'v0' ) ? __( 'v0 (Next.js export)', 'ai-html-2-element' ) : __( 'Next.js static export', 'ai-html-2-element' ),
		lovable: __( 'Lovable (Vite + React)', 'ai-html-2-element' ),
		bolt: __( 'Bolt (Vite + React)', 'ai-html-2-element' ),
		'vite-spa': __( 'Vite + React app', 'ai-html-2-element' ),
		'ai-html': __( 'AI-generated HTML', 'ai-html-2-element' ),
		'html-template': __( 'HTML template', 'ai-html-2-element' ),
		html: __( 'HTML', 'ai-html-2-element' ),
		unknown: __( 'Unknown', 'ai-html-2-element' ),
	};
	return map[ type ] ?? fallback;
}

/** One line of detection evidence. */
export function evidenceText( e: string ): string {
	const inline = /^(\d+) inline script\(s\)$/.exec( e );
	/* translators: %d: number of inline scripts. */
	if ( inline ) return sprintf( _n( '%d inline script', '%d inline scripts', Number( inline[ 1 ] ), 'ai-html-2-element' ), Number( inline[ 1 ] ) );
	const files = /^(\d+) HTML file\(s\) with asset folders$/.exec( e );
	/* translators: %d: number of HTML files. */
	if ( files ) return sprintf( _n( '%d HTML file with asset folders', '%d HTML files with asset folders', Number( files[ 1 ] ), 'ai-html-2-element' ), Number( files[ 1 ] ) );
	const map: Record< string, string > = {
		'Found package.json but no built index.html': __( 'Found package.json but no built index.html', 'ai-html-2-element' ),
		'Found package.json and src/*.tsx without a dist/ build': __( 'Found package.json and src/*.tsx without a dist/ build', 'ai-html-2-element' ),
		'Found _next/static assets': __( 'Found _next/static assets', 'ai-html-2-element' ),
		'v0 generator hint': __( 'v0 generator hint', 'ai-html-2-element' ),
		'Found <div id="root">': __( 'Found <div id="root">', 'ai-html-2-element' ),
		'Found /assets/index-*.js (Vite build)': __( 'Found /assets/index-*.js (Vite build)', 'ai-html-2-element' ),
		'Lovable markers in index.html': __( 'Lovable markers in index.html', 'ai-html-2-element' ),
		'Bolt/StackBlitz markers': __( 'Bolt/StackBlitz markers', 'ai-html-2-element' ),
		'Tailwind CDN script': __( 'Tailwind CDN script', 'ai-html-2-element' ),
		'Claude artifact hint': __( 'Claude artifact hint', 'ai-html-2-element' ),
		'Gemini Canvas hint': __( 'Gemini Canvas hint', 'ai-html-2-element' ),
		'Plain HTML document': __( 'Plain HTML document', 'ai-html-2-element' ),
		'No HTML entry file found': __( 'No HTML entry file found', 'ai-html-2-element' ),
	};
	return map[ e ] ?? e;
}

/** Interactive pattern names (badges on a section). */
export function patternLabel( p: string ): string {
	const map: Record< string, string > = {
		accordion: __( 'Accordion', 'ai-html-2-element' ),
		tabs: __( 'Tabs', 'ai-html-2-element' ),
		carousel: __( 'Carousel', 'ai-html-2-element' ),
		dialog: __( 'Popup', 'ai-html-2-element' ),
		counter: __( 'Counter', 'ai-html-2-element' ),
		repeat: __( 'Repeated cards', 'ai-html-2-element' ),
	};
	return map[ p ] ?? p;
}
