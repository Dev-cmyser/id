namespace $ {

	$mol_test({

		async 'granted land and its pointer are kept on device'( $ ) {

			const grab = ( name: string )=> $mol_wire_async( ()=> {
				const land = $.$giper_baza_glob.land_grab([[ null, $giper_baza_rank_deny ]])
				new $mol_wire_atom( name, ()=> $.$giper_baza_glob.Land( land.link() ) ).fresh()
				return land
			} )()

			const pointer = await grab( 'bog_id_land_test_pointer' )
			const data = await grab( 'bog_id_land_test_data' )
			await $mol_wire_async( pointer.Data( $giper_baza_atom_text ) ).val( data.link().str )

			pointer.persisted( false )
			data.persisted( false )

			const land = await $mol_wire_async( $ ).$bog_id_land( pointer.link().str )
			$mol_assert_equal( [ land, pointer.persisted(), data.persisted() ], [ data, true, true ] )

		},

		async 'popup Pack goes to local Base, grant is returned without it'( $ ) {

			const land = $giper_baza_land.make({ $ })
			land.post( $giper_baza_link.hole, $giper_baza_link.hole, new $giper_baza_link( 'AA111111' ), new Uint8Array([ 1 ]) )

			const parts = await $mol_wire_async( land ).diff_parts()
			const pack = $giper_baza_pack.make( parts )

			const applied = [] as string[]
			const kept = [] as string[]

			const app = $.$mol_ambient({
				$mol_storage: class extends $mol_storage {
					static persisted( next?: boolean ) {
						return next ?? false
					}
				},
				$giper_baza_glob: class extends $giper_baza_glob {
					static Land( link: $giper_baza_link ) {
						return { persisted: ()=> kept.push( link.str ) } as any
					}
					static apply_parts( parts: $giper_baza_pack_parts ) {
						for( const [ link, part ] of parts ) applied.push( `${ link } ${ part.units.length }` )
					}
				},
			})

			const grant = await $mol_wire_async( app ).$bog_id_land_take({
				lord: 'lord',
				name: '',
				pointer: 'pointer',
				pack: pack.buffer.slice( pack.byteOffset, pack.byteOffset + pack.byteLength ),
			})

			$mol_assert_equal( grant, { lord: 'lord', name: '', pointer: 'pointer' } )
			$mol_assert_equal( kept, [ land.link().str ] )
			$mol_assert_equal( applied, [ `${ land.link().str } ${ parts[0][1].units.length }` ] )

		},

		'land covers faces only when it has the latest time and all units of every peer'() {

			const master = new $giper_baza_face_map
			const land = new $giper_baza_face_map
			$mol_assert_equal( $bog_id_land_covers( land, master ), true )

			master.peer_time( 'peer', 2, 1 )
			$mol_assert_equal( $bog_id_land_covers( land, master ), false )

			land.peer_time( 'peer', 2, 0 )
			$mol_assert_equal( $bog_id_land_covers( land, master ), false )

			land.peer_time( 'peer', 2, 1 )
			land.peer_time( 'other', 3, 0 )
			$mol_assert_equal( $bog_id_land_covers( land, master ), true )

			master.peer_summ( 'peer', 2 )
			land.peer_summ( 'peer', 1 )
			$mol_assert_equal( $bog_id_land_covers( land, master ), false )

			land.peer_summ( 'peer', 2 )
			$mol_assert_equal( $bog_id_land_covers( land, master ), true )

		},

	})

}
