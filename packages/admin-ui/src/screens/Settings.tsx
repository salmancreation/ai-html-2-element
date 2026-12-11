/** Settings screen. */
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { api, asApiError } from '../lib/api';
import { ActionBar, PageTitle, Shell } from '../components/Shell';
import { Button, Card, Field, Segmented, Toggle, inputClass, useToast } from '../components/ui';
import s from './screens.module.css';

export function Settings( { onTheme }: { onTheme: ( t: Ai2kitSettings[ 'theme' ] ) => void } ) {
	const toast = useToast();
	const [ v, setV ] = useState< Ai2kitSettings >( window.ai2kitConfig.settings );
	const [ saving, setSaving ] = useState( false );
	const set = < K extends keyof Ai2kitSettings >( k: K, val: Ai2kitSettings[ K ] ): void => setV( ( x ) => ( { ...x, [ k ]: val } ) );

	const save = async (): Promise< void > => {
		setSaving( true );
		try {
			const saved = await api.saveSettings( v );
			window.ai2kitConfig.settings = saved;
			onTheme( saved.theme );
			toast( 'success', __( 'Settings saved.', 'ai-html-2-element' ) );
		} catch ( e ) {
			toast( 'danger', asApiError( e ).message );
		} finally {
			setSaving( false );
		}
	};

	return (
		<Shell>
			<PageTitle title={ __( 'Settings', 'ai-html-2-element' ) } />
			<div className={ s.settings }>
				<Card>
					<h2 className={ s.h2 }>{ __( 'Appearance', 'ai-html-2-element' ) }</h2>
					<Segmented
						label={ __( 'Theme', 'ai-html-2-element' ) }
						value={ v.theme }
						onChange={ ( t ) => {
							set( 'theme', t );
							onTheme( t );
						} }
						options={ [
							{ value: 'light', label: __( 'Light', 'ai-html-2-element' ) },
							{ value: 'dark', label: __( 'Dark', 'ai-html-2-element' ) },
							{ value: 'system', label: __( 'System', 'ai-html-2-element' ) },
						] }
					/>
				</Card>
				<Card>
					<h2 className={ s.h2 }>{ __( 'Defaults', 'ai-html-2-element' ) }</h2>
					<div className={ s.fields }>
						<Field label={ __( 'Create', 'ai-html-2-element' ) }>
							{ ( id ) => (
								<select id={ id } className={ inputClass } value={ v.output } onChange={ ( e ) => set( 'output', e.target.value as Ai2kitSettings[ 'output' ] ) }>
									<option value="page">{ __( 'New page (draft)', 'ai-html-2-element' ) }</option>
									<option value="template">{ __( 'Elementor template', 'ai-html-2-element' ) }</option>
								</select>
							) }
						</Field>
						<Field
							label={ __( 'Elementor format', 'ai-html-2-element' ) }
							help={ __( 'Auto uses Atomic elements (v4) when the Atomic editor is on, otherwise classic widgets (v3).', 'ai-html-2-element' ) }
						>
							{ ( id ) => (
								<select id={ id } className={ inputClass } value={ v.format } onChange={ ( e ) => set( 'format', e.target.value as Ai2kitSettings[ 'format' ] ) }>
									<option value="auto">{ __( 'Auto', 'ai-html-2-element' ) }</option>
									<option value="v4" disabled={ ! window.ai2kitConfig.elementor.atomic }>
										{ __( 'Atomic elements (v4)', 'ai-html-2-element' ) }
									</option>
									<option value="v3">{ __( 'Classic widgets (v3)', 'ai-html-2-element' ) }</option>
								</select>
							) }
						</Field>
						<Field label={ __( 'Global Colors & Fonts', 'ai-html-2-element' ) } help={ __( 'Replace changes the four system globals for the whole site. A backup is always kept.', 'ai-html-2-element' ) }>
							{ ( id ) => (
								<select id={ id } className={ inputClass } value={ v.kitMode } onChange={ ( e ) => set( 'kitMode', e.target.value as Ai2kitSettings[ 'kitMode' ] ) }>
									<option value="merge">{ __( 'Merge (add as custom globals)', 'ai-html-2-element' ) }</option>
									<option value="replace">{ __( 'Replace system globals', 'ai-html-2-element' ) }</option>
								</select>
							) }
						</Field>
						<Toggle checked={ v.importRemote } onChange={ ( x ) => set( 'importRemote', x ) } label={ __( 'Import remote images into the Media Library', 'ai-html-2-element' ) } help={ __( 'When off, images hosted elsewhere keep their original address.', 'ai-html-2-element' ) } />
						<Toggle checked={ v.keepSource } onChange={ ( x ) => set( 'keepSource', x ) } label={ __( 'Keep uploaded files for re-runs', 'ai-html-2-element' ) } help={ __( 'Otherwise they are deleted after import, or after 24 hours.', 'ai-html-2-element' ) } />
					</div>
				</Card>
				<Card>
					<h2 className={ s.h2 }>{ __( 'Privacy', 'ai-html-2-element' ) }</h2>
					<p className={ s.sub }>{ __( 'AI HTML 2 Element converts in your browser and saves on your server. It makes no requests to AI HTML 2 Element or any other service.', 'ai-html-2-element' ) }</p>
				</Card>
			</div>
			<ActionBar
				end={
					<Button variant="primary" loading={ saving } onClick={ save }>
						{ __( 'Save settings', 'ai-html-2-element' ) }
					</Button>
				}
			/>
		</Shell>
	);
}
