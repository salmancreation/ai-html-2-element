/** Help screen. */
import { __ } from '@wordpress/i18n';
import { PageTitle, Shell } from '../components/Shell';
import { Card, CodeBlock } from '../components/ui';
import s from './screens.module.css';

export function Help() {
	const faq: Array< [ string, string ] > = [
		[ __( 'My React/Vite site converts to a blank page', 'ai-html-2-element' ), __( 'Upload the built output (the dist folder as a ZIP), not the project source. Build with a relative base so asset paths work from any folder.', 'ai-html-2-element' ) ],
		[ __( 'Images are missing', 'ai-html-2-element' ), __( 'The build uses absolute paths (/assets/…). AI HTML 2 Element fixes most automatically; building with --base=./ fixes the rest.', 'ai-html-2-element' ) ],
		[ __( 'Imported pages render blank', 'ai-html-2-element' ), __( 'Turn on Flexbox Container in Elementor → Settings → Features. The Check step can do it for you.', 'ai-html-2-element' ) ],
		[ __( 'A section looks different', 'ai-html-2-element' ), __( 'Switch it to HTML in Review to keep it pixel-exact, or keep it Native and adjust it in Elementor.', 'ai-html-2-element' ) ],
		[ __( 'Fonts don\'t match', 'ai-html-2-element' ), __( 'AI HTML 2 Element sets the font family on each widget; Elementor loads Google Fonts automatically. Self-hosted fonts need to be added in Elementor → Custom Fonts.', 'ai-html-2-element' ) ],
	];
	return (
		<Shell>
			<PageTitle title={ __( 'Help', 'ai-html-2-element' ) } lead={ __( 'Quick answers to the most common questions.', 'ai-html-2-element' ) } />
			<div className={ s.settings }>
				<Card>
					<h2 className={ s.h2 }>{ __( 'Build a Lovable, Bolt or Vite project for upload', 'ai-html-2-element' ) }</h2>
					<CodeBlock text={ 'npm install\nnpm run build -- --base=./\n# then ZIP the dist folder and upload it' } />
				</Card>
				<Card>
					<h2 className={ s.h2 }>{ __( 'Troubleshooting', 'ai-html-2-element' ) }</h2>
					<dl className={ s.faq }>
						{ faq.map( ( [ q, a ] ) => (
							<div key={ q }>
								<dt>{ q }</dt>
								<dd>{ a }</dd>
							</div>
						) ) }
					</dl>
				</Card>
				<Card>
					<h2 className={ s.h2 }>{ __( 'Known limits', 'ai-html-2-element' ) }</h2>
					<p className={ s.sub }>{ __( 'AI HTML 2 Element converts presentational pages. App logic and backends (logins, dashboards, databases), canvas/WebGL, and complex absolutely positioned layouts are kept as HTML or not converted.', 'ai-html-2-element' ) }</p>
				</Card>
			</div>
		</Shell>
	);
}

