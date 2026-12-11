/** History (DESIGN.md §6.3). */
import { useEffect, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { api, asApiError, type Job } from '../lib/api';
import { localDate } from '../lib/format';
import { PageTitle, Shell } from '../components/Shell';
import { Badge, Button, Card, EmptyState, ErrorNotice, Modal, ScoreBadge, ScoreRing, Skeleton, useToast, type Tone } from '../components/ui';
import { sectionLabel } from '../lib/engineText';
import s from './screens.module.css';

const STATUS: Record< Job[ 'status' ], { tone: Tone; label: () => string } > = {
	imported: { tone: 'success', label: () => __( 'Imported', 'ai-html-2-element' ) },
	undone: { tone: 'neutral', label: () => __( 'Undone', 'ai-html-2-element' ) },
	failed: { tone: 'danger', label: () => __( 'Failed', 'ai-html-2-element' ) },
	uploaded: { tone: 'info', label: () => __( 'Not imported', 'ai-html-2-element' ) },
};

export function History() {
	const toast = useToast();
	const [ jobs, setJobs ] = useState< Job[] | null >( null );
	const [ error, setError ] = useState< string | null >( null );
	const [ report, setReport ] = useState< Job | null >( null );
	const [ undo, setUndo ] = useState< { job: Job; edited: boolean } | null >( null );
	const [ busy, setBusy ] = useState( false );
	const convertUrl = `${ window.ai2kitConfig.adminUrl }admin.php?page=ai2kit`;

	const load = (): void => {
		api.jobs()
			.then( setJobs )
			.catch( ( e ) => setError( asApiError( e ).message ) );
	};
	useEffect( load, [] );

	const askUndo = async ( job: Job ): Promise< void > => {
		const check = await api.undoCheck( job.uuid ).catch( () => ( { edited: false } ) );
		setUndo( { job, edited: check.edited } );
	};

	const doUndo = async (): Promise< void > => {
		if ( ! undo ) return;
		setBusy( true );
		try {
			await api.undo( undo.job.uuid );
			toast( 'success', __( 'Import undone.', 'ai-html-2-element' ) );
			setUndo( null );
			load();
		} catch ( e ) {
			toast( 'danger', asApiError( e ).message );
		} finally {
			setBusy( false );
		}
	};

	return (
		<Shell>
			<PageTitle title={ __( 'History', 'ai-html-2-element' ) } lead={ __( 'Every conversion on this site.', 'ai-html-2-element' ) } />
			{ error && <ErrorNotice title={ __( 'We couldn\'t load your history.', 'ai-html-2-element' ) } why={ error } next={ __( 'Reload the page to try again.', 'ai-html-2-element' ) } /> }
			<Card className={ s.tableCard }>
				{ jobs === null && ! error && (
					<div className={ s.skeletons }>
						{ [ 0, 1, 2 ].map( ( i ) => (
							<Skeleton key={ i } height={ 40 } />
						) ) }
					</div>
				) }
				{ jobs && jobs.length === 0 && (
					<EmptyState
						icon="history"
						title={ __( 'No conversions yet', 'ai-html-2-element' ) }
						text={ __( 'Converted pages and templates will appear here.', 'ai-html-2-element' ) }
						action={
							<Button variant="primary" size="lg" href={ convertUrl }>
								{ __( 'Start converting', 'ai-html-2-element' ) }
							</Button>
						}
					/>
				) }
				{ jobs && jobs.length > 0 && (
					<table className={ s.table }>
						<thead>
							<tr>
								<th scope="col">{ __( 'Date', 'ai-html-2-element' ) }</th>
								<th scope="col">{ __( 'Source', 'ai-html-2-element' ) }</th>
								<th scope="col">{ __( 'Pages', 'ai-html-2-element' ) }</th>
								<th scope="col">{ __( 'Score', 'ai-html-2-element' ) }</th>
								<th scope="col">{ __( 'Status', 'ai-html-2-element' ) }</th>
								<th scope="col">
									<span className="a2k-sr-only">{ __( 'Actions', 'ai-html-2-element' ) }</span>
								</th>
							</tr>
						</thead>
						<tbody>
							{ jobs.map( ( j ) => (
								<tr key={ j.uuid }>
									<td>{ localDate( j.importedAt ?? j.createdAt ) }</td>
									<td>
										<strong>{ j.title }</strong>
										{ j.sourceType && <span className={ s.sub }>{ j.sourceType }</span> }
									</td>
									<td>
										{ j.result?.created.map( ( c ) => (
											<a key={ c.id } href={ c.editUrl } className={ s.pageLink }>
												{ c.title }
											</a>
										) ) ?? '—' }
									</td>
									<td>{ j.score !== null ? <ScoreRing score={ j.score } size={ 44 } compact /> : '—' }</td>
									<td>
										<Badge tone={ STATUS[ j.status ].tone }>{ STATUS[ j.status ].label() }</Badge>
									</td>
									<td className={ s.actions }>
										{ j.result && (
											<Button size="sm" variant="ghost" icon="eye" onClick={ () => setReport( j ) }>
												{ __( 'View report', 'ai-html-2-element' ) }
											</Button>
										) }
										<Button size="sm" variant="ghost" icon="refresh" href={ convertUrl }>
											{ __( 'Re-run', 'ai-html-2-element' ) }
										</Button>
										{ j.status === 'imported' && (
											<Button size="sm" variant="ghost" icon="undo" onClick={ () => askUndo( j ) }>
												{ __( 'Undo', 'ai-html-2-element' ) }
											</Button>
										) }
									</td>
								</tr>
							) ) }
						</tbody>
					</table>
				) }
			</Card>

			{ report?.result && (
				<Modal title={ report.title } onClose={ () => setReport( null ) }>
					<ul className={ s.report }>
						{ report.result.sections.map( ( sec, i ) => (
							<li key={ i }>
								<span>{ sectionLabel( sec.label ) }</span>
								<Badge tone={ sec.mode === 'html' ? 'warning' : 'neutral' }>{ sec.mode === 'html' ? __( 'HTML', 'ai-html-2-element' ) : __( 'Native', 'ai-html-2-element' ) }</Badge>
								<ScoreBadge score={ sec.score } />
							</li>
						) ) }
					</ul>
					{ report.result.checks.map( ( c ) => (
						<p key={ c.text } className={ s.sub }>
							{ c.text }
						</p>
					) ) }
				</Modal>
			) }

			{ undo && (
				<Modal
					title={ __( 'Undo this import?', 'ai-html-2-element' ) }
					onClose={ () => setUndo( null ) }
					footer={
						<>
							<Button variant="ghost" onClick={ () => setUndo( null ) }>
								{ __( 'Keep it', 'ai-html-2-element' ) }
							</Button>
							<Button variant="danger" loading={ busy } onClick={ doUndo }>
								{ __( 'Undo import', 'ai-html-2-element' ) }
							</Button>
						</>
					}
				>
					<p>{ __( 'The page moves to the trash, the images this import added are deleted, and your Global Colors & Fonts are restored.', 'ai-html-2-element' ) }</p>
					{ undo.edited && <p className={ s.warn }>{ __( 'These pages have been edited since import.', 'ai-html-2-element' ) }</p> }
				</Modal>
			) }
		</Shell>
	);
}
