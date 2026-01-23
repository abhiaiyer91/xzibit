#!/bin/bash

# Model Compression Script
# Prerequisites:
#   npm install -g gltf-pipeline
#   brew install webp (for cwebp)

MODELS_DIR="packages/client/public/models"
OUTPUT_DIR="packages/client/public/models-compressed"

echo "=== Model Compression Script ==="
echo "This script will:"
echo "  1. Convert GLTF to GLB with Draco compression"
echo "  2. Convert PNG textures to WebP format"
echo ""

# Check for required tools
if ! command -v gltf-pipeline &> /dev/null; then
    echo "Error: gltf-pipeline not found."
    echo "Install it with: npm install -g gltf-pipeline"
    exit 1
fi

if ! command -v cwebp &> /dev/null; then
    echo "Warning: cwebp not found. Texture compression will be skipped."
    echo "Install it with: brew install webp"
    SKIP_WEBP=true
fi

# Create output directory
mkdir -p "$OUTPUT_DIR"

# Process each model directory
for model_dir in "$MODELS_DIR"/*/; do
    model_name=$(basename "$model_dir")

    # Skip generated models directory (already GLB)
    if [ "$model_name" == "generated" ]; then
        echo "Skipping generated models directory..."
        continue
    fi

    echo "Processing: $model_name"

    # Create output subdirectory
    mkdir -p "$OUTPUT_DIR/$model_name"

    # Convert GLTF to GLB with Draco compression
    if [ -f "$model_dir/scene.gltf" ]; then
        echo "  Converting GLTF to GLB with Draco compression..."
        gltf-pipeline -i "$model_dir/scene.gltf" \
            -o "$OUTPUT_DIR/$model_name/scene.glb" \
            --draco.compressionLevel 7 \
            --draco.quantizePositionBits 14 \
            --draco.quantizeNormalBits 10 \
            --draco.quantizeTexcoordBits 12

        if [ $? -eq 0 ]; then
            echo "  GLB created successfully"
        else
            echo "  Error creating GLB"
        fi
    fi

    # Convert textures to WebP (optional)
    if [ "$SKIP_WEBP" != "true" ] && [ -d "$model_dir/textures" ]; then
        echo "  Converting textures to WebP..."
        mkdir -p "$OUTPUT_DIR/$model_name/textures"

        for texture in "$model_dir/textures"/*.png; do
            if [ -f "$texture" ]; then
                texture_name=$(basename "$texture" .png)
                cwebp -q 85 "$texture" -o "$OUTPUT_DIR/$model_name/textures/$texture_name.webp" 2>/dev/null
            fi
        done

        for texture in "$model_dir/textures"/*.jpeg "$model_dir/textures"/*.jpg; do
            if [ -f "$texture" ]; then
                texture_name=$(basename "$texture" | sed 's/\.[^.]*$//')
                cwebp -q 85 "$texture" -o "$OUTPUT_DIR/$model_name/textures/$texture_name.webp" 2>/dev/null
            fi
        done

        echo "  Textures converted"
    fi

    # Copy license file
    if [ -f "$model_dir/license.txt" ]; then
        cp "$model_dir/license.txt" "$OUTPUT_DIR/$model_name/"
    fi

    echo "  Done!"
    echo ""
done

echo "=== Compression Complete ==="
echo ""
echo "Size comparison:"
echo "Original models:"
du -sh "$MODELS_DIR" 2>/dev/null || echo "  (could not calculate)"
echo ""
echo "Compressed models:"
du -sh "$OUTPUT_DIR" 2>/dev/null || echo "  (could not calculate)"
echo ""
echo "Next steps:"
echo "1. Update model paths in src/config/models.ts to use .glb extension"
echo "2. Deploy compressed models to your hosting environment"
