import * as ImageManipulator from 'expo-image-manipulator';
import type { Capture } from '../constants/Config';

export async function prepareImage({ uri, width, height }: Capture): Promise<string> {
    const limit = 1536;
    const resize = width >= height ? { width: limit } : { height: limit };
    const result = await ImageManipulator.manipulateAsync(
        uri, Math.max(width, height) > limit ? [{ resize }] : [],
        { compress: 0.82, format: ImageManipulator.SaveFormat.JPEG, base64: true }
    ).catch(() => null);
    if (!result?.base64) throw new Error('Unable to prepare the photo. Please retake it.');
    return result.base64;
}
