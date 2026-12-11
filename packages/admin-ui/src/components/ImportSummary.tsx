/** Import summary (DESIGN.md §5.10, §9 "Import success"). */
import { useEffect, useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';
import type { ImportResult } from '../lib/api';
import { Icon } from './Icon';
import { Button, Card } from './ui';
import s from './convert.module.css';

function confettiOnce(): boolean {
	try {
		if ( window.matchMedia?.( '(prefers-reduced-motion: reduce)' ).matches ) return false;
		if ( sessionStorage.getItem( 'a2k-confetti' ) ) return false;
		sessionStorage.setItem( 'a2k-confetti', '1' );
		return true;
	} catch {
		return false;
	}
}

export function ImportSummary( { result, onAnother, onUndo, onCompare, canCompare }: { result: ImportResult; onAnother: () => void; onUndo: () => void; onCompare: () => void; canCompare: boolean } ) {
	const [ confetti ] = useState( confettiOnce );
	useEffect( () => {
		document.getElementById( 'a2k-done-title' )?.focus();
	}, [] );

	const page = result.created[ 0 ];
	const images = result.media.created.length + result.media.reused;
	const summary = [
		sprintf(
			/* translators: %d: number of pages or templates. */
			_n( '%d page', '%d pages', result.created.length, 'ai-html-2-element' ),
			result.created.length
		),
		sprintf(
			/* translators: %d: number of images. */
			_n( '%d image', '%d images', images, 'ai-html-2-element' ),
			images
		),
		sprintf(
			/* translators: %d: number of colors. */
			_n( '%d color', '%d colors', result.kit.colors, 'ai-html-2-element' ),
			result.kit.colors
		),
		sprintf(
			/* translators: %d: number of fonts. */
			_n( '%d font', '%d fonts', result.kit.fonts, 'ai-html-2-element' ),
			result.kit.fonts
		),
	].join( ', ' );

	return (
		<div className={ s.done }>
			<div className={ s.hero }>
				<span className={ s.checkWrap } aria-hidden="true">
					<svg viewBox="0 0 52 52" className={ s.checkSvg }>
						<circle cx="26" cy="26" r="24" />
						<path d="M15 27l7 7 15-16" />
					</svg>
					{ confetti && Array.from( { length: 6 } ).map( ( _, i ) => <span key={ i } className={ s.confetti } style={ { '--i': i } as React.CSSProperties } /> ) }
				</span>
				<h1 id="a2k-done-title" tabIndex={ -1 }>
					{ __( 'Your site is in Elementor.', 'ai-html-2-element' ) }
				</h1>
				<p className={ s.heroSub }>
					{ sprintf(
						/* translators: %s: list like "1 page, 12 images, 6 colors, 2 fonts". */
						__( 'Done — %s added.', 'ai-html-2-element' ),
						summary
					) }
				</p>
			</div>

			<div className={ s.doneGrid }>
				<Card>
					<h2 className={ s.cardTitle }>{ __( 'Created', 'ai-html-2-element' ) }</h2>
					<ul className={ s.created }>
						{ result.created.map( ( c ) => (
							<li key={ c.id }>
								<Icon name={ c.type === 'page' ? 'file' : 'layers' } />
								<span className={ s.createdTitle }>
									<strong>{ c.title }</strong>
									<span className={ s.muted }>{ c.type === 'page' ? __( 'Draft page', 'ai-html-2-element' ) : __( 'Elementor template', 'ai-html-2-element' ) }</span>
								</span>
								<Button size="sm" variant="primary" href={ c.editUrl } icon="edit">
									{ __( 'Edit with Elementor', 'ai-html-2-element' ) }
								</Button>
								<Button size="sm" variant="secondary" href={ c.viewUrl } target="_blank" iconAfter="external">
									{ __( 'View', 'ai-html-2-element' ) }
								</Button>
							</li>
						) ) }
						{ result.kit.colors + result.kit.fonts > 0 && (
							<li>
								<Icon name="palette" />
								<span className={ s.createdTitle }>
									<strong>{ __( 'Global Colors & Fonts', 'ai-html-2-element' ) }</strong>
									<span className={ s.muted }>{ result.kit.mode === 'replace' ? __( 'System globals replaced (backed up)', 'ai-html-2-element' ) : __( 'Added as custom globals', 'ai-html-2-element' ) }</span>
								</span>
							</li>
						) }
					</ul>
				</Card>

				<Card>
					<h2 className={ s.cardTitle }>{ __( 'Things to check', 'ai-html-2-element' ) }</h2>
					{ result.checks.length ? (
						<ul className={ s.todo }>
							{ result.checks.map( ( c ) => (
								<li key={ c.text }>
									<Icon name="alert" size={ 14 } /> { c.text }
								</li>
							) ) }
						</ul>
					) : (
						<p className={ s.muted }>{ __( 'Nothing — every section mapped to native Elementor widgets.', 'ai-html-2-element' ) }</p>
					) }
				</Card>
			</div>

			<div className={ s.doneActions }>
				<Button variant="primary" size="lg" href={ page?.editUrl } icon="edit">
					{ __( 'Edit with Elementor', 'ai-html-2-element' ) }
				</Button>
				{ canCompare && (
					<Button variant="secondary" icon="eye" onClick={ onCompare }>
						{ __( 'Compare with the source', 'ai-html-2-element' ) }
					</Button>
				) }
				<Button variant="secondary" icon="refresh" onClick={ onAnother }>
					{ __( 'Convert another', 'ai-html-2-element' ) }
				</Button>
				<Button variant="ghost" icon="undo" onClick={ onUndo }>
					{ __( 'Undo this import', 'ai-html-2-element' ) }
				</Button>
			</div>

		</div>
	);
}
