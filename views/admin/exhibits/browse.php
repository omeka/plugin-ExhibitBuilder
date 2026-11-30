<?php
$title = __('Browse Exhibits') . ' ' . __('(%s total)', $total_results);
echo head(array('title'=>$title, 'bodyclass'=>'exhibits browse'));
echo item_search_filters();
?>
    
<?php if (!count($exhibits)): ?> 
    <div id="no-exhibits">
    <h2><?php echo __('There are no exhibits yet.'); ?></h2>
    
    <?php if (is_allowed('ExhibitBuilder_Exhibits','add')): ?>
        <a href="<?php echo html_escape(url('exhibits/add')); ?>" class="full-width-mobile green add button"><?php echo __('Add an Exhibit'); ?></a>
    <?php endif; ?>
    </div>
    
<?php else: ?>

<?php if (is_allowed('ExhibitBuilder_Exhibits', 'add')): ?>
    <a href="<?php echo html_escape(url('exhibits/add')); ?>" class="full-width-mobile green add button"><?php echo __('Add an Exhibit'); ?></a>
<?php endif; ?>

<?php echo pagination_links(); ?>

<div class="table-responsive">
	<table id="exhibits" class="full" aria-labelledby="content-heading">
	    <thead>
	    <tr>
	        <?php
	        $browseHeadings[__('Title')] = 'title';
	        $browseHeadings[__('Tags')] = null;
	        $browseHeadings[__('Theme')] = null;
	        $browseHeadings[__('Date Added')] = 'added';
	        echo browse_sort_links($browseHeadings, array('link_tag' => 'th scope="col"', 'list_tag' => '')); ?>
	    </tr>
	    </thead>
	    <tbody>
	
	<?php foreach($exhibits as $key=>$exhibit): ?>
	    <tr class="exhibit<?php if ($key % 2 == 1) echo ' even'; else echo ' odd'; ?>">
	        <td class="record-info">
				<?php
				$exhibitTitle = metadata($exhibit, 'title');
	            $exhibitImage = record_image($exhibit, 'square_thumbnail', ['class' => 'item-thumbnail', 'alt' => '']);
	            if ($exhibitImage) {
	                $exhibitTitle = $exhibitImage . $exhibitTitle;
				}
				$exhibitFeatured = $exhibit->featured;
				$exhibitPrivate = !$exhibit->public;
				?>
	            
	            <span class="title"><?php echo exhibit_builder_link_to_exhibit($exhibit, $exhibitTitle); ?></span>
				<?php if ($exhibitFeatured || $exhibitPrivate): ?>
				<div class="labels">
					<?php if ($exhibitFeatured): ?>
					<span class="featured label"><?php echo __('Featured'); ?></span>
					<?php endif; ?>
					<?php if ($exhibitPrivate): ?>
					<span class="private label"><?php echo __('Private'); ?></span>
					<?php endif; ?>
				</div>
				<?php endif; ?>
	            
	            <ul class="action-links group">
	                <?php if (is_allowed($exhibit, 'edit')): ?>
	                <li><?php echo link_to($exhibit, 'edit', __('Edit'), array('class'=>'edit')); ?></li>
	                <?php endif; ?>
	                <?php if (is_allowed($exhibit, 'delete')): ?>
	                <li><?php echo link_to($exhibit, 'delete-confirm', __('Delete'), array('class' => 'delete-confirm')) ?></li>
	                <?php endif; ?>
	            </ul>
	        </td>
	        <td><?php echo tag_string($exhibit, 'exhibits'); ?></td>
	        <?php
	        if ($exhibit->theme==null) {
	            $themeName = __('Current Public Theme');
	        } else {
	            $theme = Theme::getTheme($exhibit->theme);
	            $themeName = !empty($theme->title) ? $theme->title : $exhibit->theme;
	        }
	        ?>
	        <td><?php echo html_escape($themeName);?></td>
	        <td><?php echo format_date(metadata($exhibit, 'added')); ?></td>
	    </tr>
	<?php endforeach; ?>
	</tbody>
	</table>
</div>
<?php echo pagination_links(); ?>
<?php endif; ?>
<?php echo foot(); ?>
